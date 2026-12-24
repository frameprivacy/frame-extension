/** Minimal Chrome extension APIs used by the browser tests. */
declare namespace chrome {
  namespace runtime {
    function sendMessage(message: unknown): Promise<unknown>;
  }
  namespace privacy {
    namespace network {
      const webRTCIPHandlingPolicy: {
        get(details: Record<string, never>): Promise<{ value?: unknown; levelOfControl?: string }>;
      };
    }
  }
}
