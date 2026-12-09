import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  output: "standalone",
  pageExtensions: ["ts", "tsx", "mdx"],
  allowedDevOrigins: [
    "*.run.app",
    "*.europe-west2.run.app",
    "ais-dev-iu5ugggb6w2v3f3ywnsebf-377141129621.europe-west2.run.app",
    "ais-pre-iu5ugggb6w2v3f3ywnsebf-377141129621.europe-west2.run.app",
  ],
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
