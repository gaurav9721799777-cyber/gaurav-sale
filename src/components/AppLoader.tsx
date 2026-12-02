import React from "react";
import { IconBolt } from "./FontAwesomeIcons";
import brandLogo from "../assets/gs-logo.png";
import { assetSource } from "../utils/assetSource";

type AppLoaderProps = {
  label?: string;
  variant?: "screen" | "section" | "inline";
};

export default function AppLoader({
  label = "Loading",
  variant = "section",
}: AppLoaderProps) {
  return (
    <div
      className={`gs-app-loader gs-app-loader-${variant}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      {variant === "screen" ? (
        <div className="gs-loader-screen-content">
          <div className="gs-loader-panel">
            <span className="gs-loader-logo">
              <img
                src={assetSource(brandLogo)}
                alt="Gaurav Sales logo"
              />
            </span>
            <span className="gs-loader-divider" aria-hidden="true" />
              <span className="gs-loader-power-icon" aria-hidden="true">
                <IconBolt size={36} />
              </span>
            <span className="gs-loader-screen-track" aria-hidden="true">
              <i />
            </span>
            <span className="gs-loader-status">
              <i />
              {label}
            </span>
          </div>
        </div>
      ) : (
        <>
          <span className="gs-app-loader-emblem">
            <img src={assetSource(brandLogo)} alt="" />
          </span>
          <span className="gs-app-loader-copy">
            <strong>{label}</strong>
            <span className="gs-app-loader-track">
              <i />
            </span>
          </span>
        </>
      )}
    </div>
  );
}
