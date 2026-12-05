export interface PincodeLookupResult {
  city: string;
  state: string;
  /** District the PIN code belongs to (same value as `city` for the India Post lookup). */
  district?: string;
  /** Post-office / town / village names served by this PIN code, when the lookup returns them. */
  places?: string[];
}

export async function lookupPincode(pincode: string): Promise<PincodeLookupResult | null> {
  if (!/^\d{6}$/.test(pincode)) return null;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!res.ok) throw new Error("API failed");

    const data = (await res.json()) as { Status: string; PostOffice: { Name?: string; District: string; State: string }[] | null }[];
    const postOffices = data[0]?.PostOffice ?? [];
    const postOffice = postOffices[0];
    if (!postOffice) throw new Error("No PostOffice found");

    const places = Array.from(new Set(postOffices.map((office) => office.Name?.trim()).filter((name): name is string => Boolean(name))));
    return { city: postOffice.District, state: postOffice.State, district: postOffice.District, places };
  } catch {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(`https://api.zippopotam.us/in/${pincode}`, {
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) return null;

      const data = await res.json();
      const place = data.places?.[0];
      if (!place) return null;

      const places = Array.from(
        new Set(((data.places ?? []) as Record<string, string>[]).map((entry) => entry["place name"]?.trim()).filter((name): name is string => Boolean(name))),
      );
      return { city: place["place name"] || place.state, state: place.state, places };
    } catch {
      return null;
    }
  }
}
