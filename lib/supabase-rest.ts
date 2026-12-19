export interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
}

export interface SupabaseRestClientOptions extends SupabaseConfig {
  fetchImpl?: typeof fetch;
}

export class SupabaseRestError extends Error {
  status: number;
  code: string | null;
  details: string | null;
  hint: string | null;

  constructor(
    message: string,
    status: number,
    code: string | null = null,
    details: string | null = null,
    hint: string | null = null,
  ) {
    super(message);
    this.name = "SupabaseRestError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.hint = hint;
  }
}

export function getSupabaseConfig(
  env: Record<string, string | undefined> = process.env,
): SupabaseConfig | null {
  const url = env.SUPABASE_URL?.trim();
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) {
    return null;
  }
  return {
    url: url.replace(/\/+$/, ""),
    serviceRoleKey,
  };
}

export interface SupabaseRestClient {
  rpc<T>(fnName: string, params?: Record<string, unknown>): Promise<T>;
  select<T>(table: string, query?: string): Promise<T>;
  insert<T>(
    table: string,
    rows: Record<string, unknown> | Record<string, unknown>[],
    options?: { returning?: boolean },
  ): Promise<T>;
  upsert<T>(
    table: string,
    rows: Record<string, unknown> | Record<string, unknown>[],
    options?: {
      onConflict?: string;
      returning?: boolean;
      ignoreDuplicates?: boolean;
    },
  ): Promise<T>;
  patch<T>(
    table: string,
    filterQuery: string,
    values: Record<string, unknown>,
    options?: { returning?: boolean },
  ): Promise<T>;
}

async function parseErrorResponse(res: Response): Promise<SupabaseRestError> {
  let message = `Supabase REST error (${res.status})`;
  let code: string | null = null;
  let details: string | null = null;
  let hint: string | null = null;

  try {
    const text = await res.text();
    if (text) {
      const parsed = JSON.parse(text) as Record<string, unknown>;
      if (typeof parsed.message === "string" && parsed.message) {
        message = parsed.message;
      }
      if (typeof parsed.code === "string" && parsed.code) {
        code = parsed.code;
      }
      if (typeof parsed.details === "string" && parsed.details) {
        details = parsed.details;
      }
      if (typeof parsed.hint === "string" && parsed.hint) {
        hint = parsed.hint;
      }
    }
  } catch {
    // Keep default error message when body is not JSON.
  }

  return new SupabaseRestError(message, res.status, code, details, hint);
}

export function createSupabaseRestClient(
  options: SupabaseRestClientOptions,
): SupabaseRestClient {
  const baseUrl = options.url.replace(/\/+$/, "");
  const serviceRoleKey = options.serviceRoleKey;
  const fetchFn = options.fetchImpl ?? fetch;

  async function request<T>(
    path: string,
    init: {
      method: "GET" | "POST" | "PATCH";
      body?: unknown;
      prefer?: string;
    },
  ): Promise<T> {
    const headers: Record<string, string> = {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    };

    if (init.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    if (init.prefer) {
      headers.Prefer = init.prefer;
    }

    const res = await fetchFn(`${baseUrl}${path}`, {
      method: init.method,
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });

    if (!res.ok) {
      throw await parseErrorResponse(res);
    }

    if (res.status === 204) {
      return null as T;
    }

    const text = await res.text();
    if (!text) {
      return null as T;
    }

    return JSON.parse(text) as T;
  }

  return {
    rpc<T>(fnName: string, params: Record<string, unknown> = {}): Promise<T> {
      return request<T>(`/rest/v1/rpc/${encodeURIComponent(fnName)}`, {
        method: "POST",
        body: params,
      });
    },

    select<T>(table: string, query = ""): Promise<T> {
      const suffix = query ? `?${query}` : "";
      return request<T>(`/rest/v1/${encodeURIComponent(table)}${suffix}`, {
        method: "GET",
      });
    },

    insert<T>(
      table: string,
      rows: Record<string, unknown> | Record<string, unknown>[],
      opts?: { returning?: boolean },
    ): Promise<T> {
      const returning = opts?.returning !== false;
      return request<T>(`/rest/v1/${encodeURIComponent(table)}`, {
        method: "POST",
        body: rows,
        prefer: returning ? "return=representation" : "return=minimal",
      });
    },

    upsert<T>(
      table: string,
      rows: Record<string, unknown> | Record<string, unknown>[],
      opts?: {
        onConflict?: string;
        returning?: boolean;
        ignoreDuplicates?: boolean;
      },
    ): Promise<T> {
      const returning = opts?.returning !== false;
      const resolution = opts?.ignoreDuplicates
        ? "ignore-duplicates"
        : "merge-duplicates";
      const conflict = opts?.onConflict
        ? `?on_conflict=${encodeURIComponent(opts.onConflict)}`
        : "";
      return request<T>(`/rest/v1/${encodeURIComponent(table)}${conflict}`, {
        method: "POST",
        body: rows,
        prefer: `resolution=${resolution},return=${returning ? "representation" : "minimal"}`,
      });
    },

    patch<T>(
      table: string,
      filterQuery: string,
      values: Record<string, unknown>,
      opts?: { returning?: boolean },
    ): Promise<T> {
      const returning = opts?.returning !== false;
      const suffix = filterQuery ? `?${filterQuery}` : "";
      return request<T>(`/rest/v1/${encodeURIComponent(table)}${suffix}`, {
        method: "PATCH",
        body: values,
        prefer: returning ? "return=representation" : "return=minimal",
      });
    },
  };
}
