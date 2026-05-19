export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { detail?: string | { msg?: string }[] };
    if (typeof data.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data.detail) && data.detail[0]?.msg) {
      return data.detail.map((d) => d.msg).join(". ");
    }
  } catch {
    // ignore JSON parse errors
  }

  switch (response.status) {
    case 400:
      return "Некорректный запрос. Проверьте введённые данные.";
    case 404:
      return "Ресурс не найден.";
    case 409:
      return "Конфликт: операция недоступна в текущем состоянии.";
    case 502:
    case 503:
      return "Сервер временно недоступен. Попробуйте позже.";
    default:
      return `Ошибка сервера (${response.status}).`;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Не удалось подключиться к серверу. Убедитесь, что оркестратор запущен (порт 8000).",
      0,
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
