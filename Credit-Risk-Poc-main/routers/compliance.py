from fastapi import APIRouter, HTTPException
from agent2 import Agent2
from utils import records_to_df

router = APIRouter()


@router.post("/run")
def run_checks(records: list[dict], target_col: str = None):
    df = records_to_df(records)
    a2 = Agent2("rag_store/rules.json")
    col_types = __import__('utils').detect_column_types(df)
    flags_data = a2.check_data(df, col_types)
    fe_plan = {}
    flags_feature = a2.check_features(fe_plan, all_columns=list(df.columns))
    return {"data_flags": flags_data, "feature_flags": flags_feature, "report": a2.get_full_report()}
