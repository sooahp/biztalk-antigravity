// 배포 시 프론트엔드와 백엔드가 다른 도메인이면 실제 백엔드 URL(예: "https://your-api.vercel.app")로 변경하세요.
const DEFAULT_LOCAL_API_BASE = "http://localhost:8000";
const API_BASE =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1") &&
    window.location.port !== "8000")
    ? DEFAULT_LOCAL_API_BASE
    : "";

const AUDIENCE_LABELS = {
  boss: "상사 / 임원",
  colleague: "타팀 동료",
  client: "고객 / 외부",
  team: "팀 내 동료",
};

const targetButtons = document.querySelectorAll(".target-btn");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const loadingIndicator = document.getElementById("loadingIndicator");
const errorMessage = document.getElementById("errorMessage");
const resultStatus = document.getElementById("resultStatus");

let copyResetTimer = null;

function getSelectedTarget() {
  return document.querySelector(".target-btn.active")?.dataset.target ?? "";
}

function selectAudience(selectedButton) {
  targetButtons.forEach((button) => {
    const isSelected = button === selectedButton;
    button.classList.toggle("active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function setLoading(isLoading) {
  convertBtn.disabled = isLoading;
  convertBtn.textContent = isLoading ? "변환 중..." : "변환하기";
  loadingIndicator.hidden = !isLoading;
  targetButtons.forEach((button) => {
    button.disabled = isLoading;
  });
}

function updateCopyButtonState() {
  copyBtn.disabled = outputText.value.trim().length === 0;
}

async function convertTone() {
  const text = inputText.value.trim();
  const target = getSelectedTarget();

  if (!text) {
    showError("변환할 원문을 입력해 주세요.");
    inputText.focus();
    return;
  }

  if (!target) {
    showError("수신 대상을 선택해 주세요.");
    return;
  }

  clearError();
  resultStatus.classList.remove("error");
  resultStatus.textContent = "";
  setLoading(true);

  try {
    const response = await fetch(`${API_BASE}/api/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, target_audience: target }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail =
        typeof data.detail === "string"
          ? data.detail
          : "변환 요청을 처리하지 못했습니다. 입력 내용을 확인한 뒤 다시 시도해 주세요.";
      showError(detail);
      return;
    }

    outputText.value = data.converted_text ?? "";
    updateCopyButtonState();
    const audienceLabel = AUDIENCE_LABELS[target] ?? target;
    resultStatus.textContent = `${audienceLabel} 기준으로 변환되었습니다.`;
  } catch (error) {
    showError(
      "서버에 연결할 수 없습니다. 백엔드 서버가 실행 중인지 확인해 주세요."
    );
  } finally {
    setLoading(false);
  }
}

async function copyResult() {
  const textToCopy = outputText.value;
  if (!textToCopy.trim()) {
    return;
  }

  let copied = false;

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(textToCopy);
      copied = true;
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    try {
      outputText.focus();
      outputText.select();
      copied = document.execCommand("copy");
      window.getSelection()?.removeAllRanges();
    } catch {
      copied = false;
    }
  }

  if (!copied) {
    resultStatus.classList.add("error");
    resultStatus.textContent =
      "클립보드 복사에 실패했습니다. 결과 텍스트를 직접 복사해 주세요.";
    return;
  }

  resultStatus.classList.remove("error");
  copyBtn.textContent = "복사됨";
  resultStatus.textContent = "클립보드에 복사되었습니다.";

  if (copyResetTimer) {
    clearTimeout(copyResetTimer);
  }
  copyResetTimer = setTimeout(() => {
    copyBtn.textContent = "복사하기";
  }, 2000);
}

targetButtons.forEach((button) => {
  button.addEventListener("click", () => selectAudience(button));
});

inputText.addEventListener("input", () => {
  if (!errorMessage.hidden && inputText.value.trim()) {
    clearError();
  }
});

convertBtn.addEventListener("click", convertTone);
copyBtn.addEventListener("click", copyResult);
updateCopyButtonState();
