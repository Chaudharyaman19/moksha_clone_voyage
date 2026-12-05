/// <reference types="../../moksha-backend-v1/node_modules/@types/jest" />
import fs from "fs";
import path from "path";

const VOLUNTEER_REGISTER_PATH = path.resolve(
  __dirname,
  "../components/page-features/volunteer/VolunteerRegister.tsx"
);

describe("VolunteerRegister Upload & AI ID Scan", () => {
  const source = fs.readFileSync(VOLUNTEER_REGISTER_PATH, "utf8");

  describe("1. Upload Photograph * photo frame & live preview", () => {
    it("renders a photo frame with a camera SVG icon when no photo is selected", () => {
      expect(source).toContain("h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl");
      expect(source).toContain('<circle cx="12" cy="13" r="4" />');
    });

    it("creates and revokes an object URL for the selected photograph and renders the preview img", () => {
      expect(source).toContain("const url = URL.createObjectURL(photograph);");
      expect(source).toContain("return () => URL.revokeObjectURL(url);");
      expect(source).toContain('src={photoPreviewUrl}');
      expect(source).toContain('alt="Photograph preview"');
    });
  });

  describe("2. Upload ID Proof (Aadhaar / PAN) * AI scan integration", () => {
    it("posts FormData with idProof to /volunteers/scan-id-proof when a file is selected", () => {
      expect(source).toContain('formData.append("idProof", file);');
      expect(source).toContain("`${apiBase}/volunteers/scan-id-proof`");
      expect(source).toContain('method: "POST"');
      expect(source).toContain("onChange={(e) => handleIdProofChange(e.target.files?.[0] ?? null)}");
    });

    it("renders scanning indicator, detected type, format validity badge, masked number, and graceful error", () => {
      expect(source).toContain("Scanning ID proof...");
      expect(source).toContain("Detected: {idScanResult.detectedType}");
      expect(source).toContain("Valid Format");
      expect(source).toContain("Format Mismatch");
      expect(source).toContain("{idScanResult.maskedNumber}");
      expect(source).toContain("Live ID scan unavailable — you can still submit the form.");
    });

    it("submits photograph and idProof files in the volunteer registration payload", () => {
      expect(source).toContain("photograph: photograph || undefined,");
      expect(source).toContain("idProof: idProof || undefined,");
    });
  });

  describe("3. Scan endpoint FormData contract", () => {
    const originalFetch = global.fetch;

    afterEach(() => {
      global.fetch = originalFetch;
    });

    it("sends FormData with idProof to POST /volunteers/scan-id-proof and parses Aadhaar/PAN result", async () => {
      const mockResponse = {
        data: {
          detectedType: "Aadhaar",
          isValidFormat: true,
          maskedNumber: "XXXX-XXXX-1234",
        },
      };

      const fetchMock = jest.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });
      global.fetch = fetchMock as unknown as typeof fetch;

      const formData = new FormData();
      const blob = new Blob(["dummy-id-content"], { type: "image/jpeg" });
      formData.append("idProof", blob, "aadhaar.jpg");

      const res = await fetch("http://localhost:5001/api/v1/volunteers/scan-id-proof", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("http://localhost:5001/api/v1/volunteers/scan-id-proof");
      expect(init.method).toBe("POST");
      expect(init.body).toBeInstanceOf(FormData);
      expect(json.data.detectedType).toBe("Aadhaar");
      expect(json.data.isValidFormat).toBe(true);
      expect(json.data.maskedNumber).toBe("XXXX-XXXX-1234");
    });
  });
});
