import React from "react";
import { Button } from "@mantine/core";
import {
  IconArrowRight,
  IconBolt,
  IconHeart,
  IconShieldCheck,
} from "../components/FontAwesomeIcons";
import PageHeading from "../components/PageHeading";
import type { RoutePath } from "../Route/NextAppRoutes";
import aboutPageHero from "../assets/about-page-hero.webp";
import aboutUsPoster from "../assets/about-us-poster.webp";
import aboutFounderPortrait from "../assets/about-founder-portrait-split.webp";
import { assetSource } from "../utils/assetSource";

type AboutPageProps = { navigate: (path: RoutePath) => void };

export default function AboutPage({ navigate }: AboutPageProps) {
  return (
    <section className="gs-page gs-container">
      <PageHeading
        eyebrow="ABOUT GAURAV SALES"
        title={
          <>
            A better way to choose <em>home power.</em>
          </>
        }
        description="We believe finding a dependable inverter should feel clear, personal, and supported from the first question to delivery."
        fullImage={aboutPageHero}
        className="gs-wide-banner"
        imageAlt="About Gaurav Sales banner featuring its inverter and battery store and power products"
      />
      <section
        className="gs-about-founder"
        aria-labelledby="gs-about-founder-heading"
      >
        <div className="gs-about-founder-photos">
          <img
            src={assetSource(aboutFounderPortrait)}
            alt="Illustrated portrait of the Gaurav Sales proprietor"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="gs-about-story-copy">
          <div className="gs-about-story-content">
            <span className="gs-eyebrow">BUSINESS PROFILE · AZAMGARH</span>
            <h2 id="gs-about-founder-heading">Gaurav Sales</h2>
            <div className="gs-about-story-article">
              <p>
                Established in 1989, Gaurav Sales has grown alongside the people
                and businesses of Azamgarh. For more than 35 years, the focus has
                stayed on dependable products, useful advice, and service
                customers can rely on.
              </p>
              <p>
                The battery range serves cars, bikes, and tractors, while the
                electrical section brings together inverters, stabilizers,
                chargers, UPS systems, wires, and everyday accessories.
              </p>
              <p>
                Gaurav Sales distributes trusted names in the region, including
                Microtek, SF Batteries, Exide, V-Guard, and Tata Green. Customers
                can also find specialist equipment from Elak, Thimson, Servo,
                GM Modular, and Paraflex.
              </p>
              <p>
                From chargers and load testers to hydrometers, acid fillers,
                modular switches, and Online UPS solutions, the range supports a
                variety of household, vehicle, and business needs.
              </p>
              <p>
                Business customers can also enquire about Tally ERP 9 and Biz
                Analyst. Across every category, Gaurav Sales remains committed to
                quality, trust, and attentive service.
              </p>
            </div>
          </div>
        </div>
      </section>
      <div
        className="gs-about-divider"
        role="separator"
        aria-orientation="horizontal"
      >
        <span className="gs-about-divider-mark" aria-hidden="true" />
      </div>
      <div className="gs-about-layout">
        <div className="gs-about-copy">
          <span className="gs-eyebrow">BACKUP POWER, EXPLAINED</span>
          <h2>Keep the essentials running.</h2>
          <p>
            An inverter converts energy stored in its battery into usable power
            when the mains supply is interrupted. With a well-planned setup,
            essential lights, fans, and communication devices can keep working
            while you wait for the electricity to return.
          </p>
          <p>
            The battery is the reserve behind that backup. Its capacity, age,
            and condition all influence how long connected appliances can run,
            so choosing a battery should start with the equipment you actually
            need to keep on—not simply the biggest unit available.
          </p>
          <p>
            At home, backup power can make an outage easier to manage by
            keeping lighting, a fan, or a Wi-Fi router available. In a shop or
            small office, a correctly sized system can help essential daily
            tasks continue with less disruption.
          </p>
          <p>
            To find a suitable combination, list the devices you want to run,
            check their power requirements, and decide how much backup time you
            need. Matching the inverter and battery to that real-world load
            helps set clear expectations for runtime and charging.
          </p>
          <Button className="gs-button" onClick={() => navigate("/products")}>
            Explore our products
            <span className="gs-about-cta-arrow" aria-hidden="true">
              <IconArrowRight size={14} />
            </span>
          </Button>
        </div>
        <div className="gs-about-image">
          <img
            src={assetSource(aboutUsPoster)}
            alt="Gaurav Sales About Us poster showing its store, inverter and battery brands, and services"
            decoding="async"
            loading="lazy"
          />
        </div>
      </div>
      <div
        className="gs-about-divider"
        role="separator"
        aria-orientation="horizontal"
      >
        <span className="gs-about-divider-mark" aria-hidden="true" />
      </div>
      <div className="gs-values-grid">
        <article>
          <span className="gs-value-icon is-power">
            <IconBolt />
          </span>
          <h3>Power that fits</h3>
          <p>
            Explore backup options suited to your space and everyday use.
          </p>
          <p>
            We help you consider capacity, runtime, and product compatibility.
          </p>
        </article>
        <article>
          <span className="gs-value-icon is-service">
            <IconHeart />
          </span>
          <h3>People come first</h3>
          <p>
            Get patient, practical guidance while comparing your options.
          </p>
          <p>
            Our team is here to make product questions easier to answer.
          </p>
        </article>
        <article>
          <span className="gs-value-icon is-support">
            <IconShieldCheck />
          </span>
          <h3>Support you can count on</h3>
          <p>
            Know what to expect with ordering, delivery, and warranty details.
          </p>
          <p>
            We stay available to help with questions after your purchase.
          </p>
        </article>
      </div>
    </section>
  );
}
