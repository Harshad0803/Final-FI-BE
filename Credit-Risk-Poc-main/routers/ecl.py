from fastapi import APIRouter, HTTPException
from utils import records_to_df
import ecl_engine as ecl

router = APIRouter()


@router.post("/compute")
def compute_ecl(records: list[dict], model_b64: str, ead_col: str):
    df = records_to_df(records)
    # Expect model_b64 to be a serialized pipeline — reuse deserialize helper
    from utils import deserialize_model_from_base64
    pipeline = deserialize_model_from_base64(model_b64)
    X = df.drop(columns=[c for c in df.columns if c == ead_col])
    X_features = X.select_dtypes(include=["number"]).copy()
    try:
        res_df, summary = ecl.compute(pipeline, X_features, df, ead_col)
        return {"summary": summary, "rows": len(res_df)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
