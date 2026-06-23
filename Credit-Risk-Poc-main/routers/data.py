from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
import pandas as pd

from utils import generate_synthetic_credit_dataset, records_to_df, df_to_records, sanitize_json

router = APIRouter()


@router.post("/upload")
async def upload_csv(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = pd.read_csv(pd.io.common.BytesIO(contents))
        preview = sanitize_json(df.head(5).to_dict(orient="records"))
        return {"rows": len(df), "cols": len(df.columns), "preview": preview}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/synthetic")
def synthetic(n_samples: int = 2000):
    df = generate_synthetic_credit_dataset(n_samples=n_samples)
    preview = sanitize_json(df.head(5).to_dict(orient="records"))
    return {"rows": len(df), "cols": len(df.columns), "preview": preview}
