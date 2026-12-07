type EnvironmentLookup = (name: string) => string | undefined;

export function getRecaptchaSiteKey(getEnvironmentValue: EnvironmentLookup): string {
  return (
    getEnvironmentValue("RECAPTCHA_SITE_KEY")?.trim() ||
    getEnvironmentValue("VITE_RECAPTCHA_SITE_KEY")?.trim() ||
    ""
  );
}