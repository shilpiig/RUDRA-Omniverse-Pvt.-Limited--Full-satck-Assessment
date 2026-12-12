import { validateSocialContentClaims } from "../src/services/ai.service.js";

describe("validateSocialContentClaims", () => {
  test("rejects unsupported absolute claims", () => {
    const result = validateSocialContentClaims({
      caption: "Our treatment cures every problem with 100% guaranteed results.",
      keyFacts: "",
    });

    expect(result.valid).toBe(false);
  });

  test("allows an absolute claim when it is present in supplied facts", () => {
    const result = validateSocialContentClaims({
      caption: "This certified service guarantees a result.",
      keyFacts: "The service guarantees a result under the written agreement.",
    });

    expect(result.valid).toBe(true);
  });

  test("allows ordinary factual content", () => {
    const result = validateSocialContentClaims({
      caption: "Discover our new community workshop and reserve your place.",
      keyFacts: "The workshop starts next Friday.",
    });

    expect(result.valid).toBe(true);
  });
});
