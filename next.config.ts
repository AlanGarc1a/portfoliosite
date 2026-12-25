import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // A local preview of draft privacy pages is built apart from the real build.
  ...(process.env.POLICY_PREVIEW_DIR
    ? { distDir: ".next-policy-preview" }
    : {}),
};

export default nextConfig;
