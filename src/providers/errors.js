export class ProviderError extends Error {
  constructor(kind, message) {
    super(message);
    this.name = 'ProviderError';
    // kind ∈ "auth" | "rate_limit" | "cors" | "no_websearch" | "network" | "unknown"
    this.kind = kind; 
  }
}
