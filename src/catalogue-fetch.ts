export async function fetchCatalogueFile(
  file: string,
  sha256: string,
  unavailable: string,
): Promise<Response> {
  if (!/^[a-f0-9]{64}$/.test(sha256)) throw new Error(unavailable);
  const bytes = sha256.match(/../g)!.map((pair) => parseInt(pair, 16));
  const integrity = "sha256-" + btoa(String.fromCharCode(...bytes));
  for (const cache of ["default", "reload"] as const) {
    try {
      const response = await fetch(file, { integrity, cache });
      if (response.ok) return response;
    } catch {
      // A stale offline copy fails browser integrity checks. Retry once online.
    }
  }
  throw new Error(unavailable);
}
