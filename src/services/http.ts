const TIMEOUT_MS = 10_000;

/** GET с таймаутом; любой сбой превращается в сообщение, которое можно показать пользователю. */
export async function getJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response: Response;
  let body: string;
  try {
    response = await fetch(url, { signal: controller.signal });
    body = await response.text();
  } catch {
    throw new Error(
      controller.signal.aborted
        ? `Сервер не ответил за ${TIMEOUT_MS / 1000} секунд`
        : 'Нет соединения с сервером. Проверьте интернет',
    );
  } finally {
    clearTimeout(timer);
  }
  if (!response.ok) throw new Error(`Сервер ответил ошибкой ${response.status}`);
  try {
    return JSON.parse(body) as T;
  } catch {
    throw new Error('Сервер прислал непонятный ответ');
  }
}
