"""LangChain 및 Upstage Solar-Pro4 기반 말투 변환 서비스."""

import os
from pathlib import Path

from dotenv import load_dotenv
from langchain.messages import HumanMessage, SystemMessage
from langchain_upstage import ChatUpstage

from prompts.templates import PROMPTS

# 프로젝트 루트의 .env 파일을 로드합니다(배포 환경에서는 환경 변수를 그대로 사용).
ROOT_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=ROOT_ENV_PATH)

MODEL_NAME = "solar-pro4"


def convert_tone(text: str, target_audience: str) -> str:
    """수신 대상에 맞는 시스템 프롬프트를 적용해 Upstage Solar-Pro4로 말투를 변환합니다."""
    if not os.getenv("UPSTAGE_API_KEY"):
        raise ValueError("UPSTAGE_API_KEY 환경 변수가 설정되지 않았습니다.")

    system_prompt = PROMPTS.get(target_audience)
    if system_prompt is None:
        raise ValueError(f"지원하지 않는 수신 대상입니다: {target_audience}")

    llm = ChatUpstage(model=MODEL_NAME)
    messages = [
        SystemMessage(content=system_prompt),
        HumanMessage(content=text),
    ]
    response = llm.invoke(messages)
    return str(response.content).strip()
