from fastapi import APIRouter, HTTPException
from rag_core import RAGCore

router = APIRouter()


@router.post("/ingest")
def ingest():
    core = RAGCore()
    n = core.ingest()
    return {"indexed_chunks": n}


@router.post("/ask")
def ask(question: str, top_k: int = 8):
    core = RAGCore()
    res = core.ask(question, top_k=top_k)
    return res
