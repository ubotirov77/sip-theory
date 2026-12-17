"use client";

import { ShopProvider } from "@/store/shop";
import { Bag } from "./Bag";
import { Customizer } from "./Customizer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Intro } from "./Intro";
import { Menu } from "./Menu";
import { Editorial, Footer, Newsletter, SmoothScroll, Story, Toast } from "./Sections";

export function Experience() {
  return (
    <ShopProvider>
      <SmoothScroll />
      <Intro />
      <Header />
      <main id="main">
        <Hero />
        <Menu />
        <Editorial />
        <Story />
        <Newsletter />
      </main>
      <Footer />
      <Customizer />
      <Bag />
      <Toast />
    </ShopProvider>
  );
}
