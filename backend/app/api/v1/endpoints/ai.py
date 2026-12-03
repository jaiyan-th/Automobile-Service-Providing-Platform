from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, Field
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.core.exceptions import NotFoundException
from app.db.session import get_db
from app.integrations.ai.assistant import run_assistant_turn
from app.models.ai_conversation import AIConversation, AIMessage
from app.models.user import User
from app.schemas.common import MessageResponse

router = APIRouter(prefix="/ai", tags=["RoadConnect AI"])


class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=1000)
    conversation_id: str | None = None
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    language: str | None = Field(default=None, pattern="^(en|ta)$")


@router.post("/chat")
async def chat_with_assistant(
    payload: AIChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    conversation: AIConversation | None = None
    if payload.conversation_id:
        conversation = (
            await db.execute(
                select(AIConversation).where(
                    AIConversation.id == payload.conversation_id,
                    AIConversation.user_id == current_user.id,
                )
            )
        ).scalar_one_or_none()
        if conversation is None:
            raise NotFoundException("Conversation not found")
    else:
        conversation = AIConversation(
            user_id=current_user.id,
            title=payload.message.strip()[:80],
        )
        db.add(conversation)
        await db.flush()

    db.add(
        AIMessage(
            conversation_id=conversation.id,
            role="user",
            content=payload.message.strip(),
            tokens_used=0,
        )
    )

    result = await run_assistant_turn(
        db,
        user_message=payload.message.strip(),
        latitude=payload.latitude,
        longitude=payload.longitude,
        language=payload.language or current_user.preferred_language,
    )

    db.add(
        AIMessage(
            conversation_id=conversation.id,
            role="assistant",
            content=result["reply"],
            tokens_used=result["tokens_used"],
        )
    )
    await db.commit()

    return {"conversation_id": conversation.id, **result}


@router.get("/conversations")
async def list_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    convs = (
        (
            await db.execute(
                select(AIConversation)
                .where(AIConversation.user_id == current_user.id)
                .order_by(AIConversation.updated_at.desc())
            )
        )
        .scalars()
        .all()
    )
    return [
        {
            "id": c.id,
            "title": c.title,
            "created_at": c.created_at.isoformat(),
            "updated_at": c.updated_at.isoformat(),
        }
        for c in convs
    ]


@router.get("/conversations/{conversation_id}")
async def get_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    conv = (
        await db.execute(
            select(AIConversation).where(
                AIConversation.id == conversation_id,
                AIConversation.user_id == current_user.id,
            )
        )
    ).scalar_one_or_none()
    if conv is None:
        raise NotFoundException("Conversation not found")
    msgs = (
        (
            await db.execute(
                select(AIMessage).where(AIMessage.conversation_id == conv.id).order_by(AIMessage.created_at.asc())
            )
        )
        .scalars()
        .all()
    )
    return {
        "id": conv.id,
        "title": conv.title,
        "messages": [
            {
                "id": m.id,
                "role": m.role,
                "content": m.content,
                "created_at": m.created_at.isoformat(),
            }
            for m in msgs
        ],
    }


@router.delete("/conversations/{conversation_id}", response_model=MessageResponse, status_code=status.HTTP_200_OK)
async def delete_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await db.execute(
        delete(AIConversation).where(
            AIConversation.id == conversation_id,
            AIConversation.user_id == current_user.id,
        )
    )
    if res.rowcount == 0:
        raise NotFoundException("Conversation not found")
    await db.commit()
    return MessageResponse(message="Conversation deleted")
