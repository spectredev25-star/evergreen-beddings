"use client";

import dynamic from "next/dynamic";

const BedroomScene = dynamic(
  () => import("@/components/showroom/BedroomScene"),
  {
    ssr: false,
    loading: () => (
      <div className="scene-loading">Preparing the Evergreen room…</div>
    ),
  },
);

export default BedroomScene;
