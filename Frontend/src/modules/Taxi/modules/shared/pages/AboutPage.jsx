import React, { useEffect } from 'react';
import { Users } from 'lucide-react';
import api from '../../../shared/api/axiosInstance';
import InfoLayout from '../../../../LandingPage/site/InfoLayout';
import useSitePage from '../../../../LandingPage/site/useSitePage';
import { Container, Icon, Reveal, hexToRgba, useContent } from '../../../../LandingPage/components/ui';

/** What Gogo does, as four tiles under the About text (taken from the website's services). */
const WhatWeDo = () => {
  const { services, colors } = useContent();
  if (!services.items.length) return null;
  return (
    <Container className="pt-14 sm:pt-20">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {services.items.map((item, i) => (
          <Reveal key={`${item.key}-${i}`} delay={i * 0.08}>
            <div className="h-full rounded-3xl border border-slate-200 bg-white p-6">
              <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl text-white" style={{ background: colors[item.key] || colors.food, boxShadow: `0 14px 26px -10px ${hexToRgba(colors[item.key] || colors.food, 0.6)}` }}>
                <Icon name={item.icon} size={22} />
              </span>
              <h3 className="text-lg font-extrabold text-slate-900">{item.name}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">{item.tagline}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Container>
  );
};

const AboutPage = () => {
  const { html, loading } = useSitePage(api, 'about_us');
  useEffect(() => { document.title = 'About us | Gogo'; }, []);
  return (
    <InfoLayout
      path="/taxi/about"
      eyebrow="About us"
      title="About Gogo"
      subtitle="One app for food, groceries, rides and shopping, built to make everyday life simpler."
      icon={Users}
      service="food"
      crumbs={['About us']}
      html={html}
      loading={loading}
      before={<WhatWeDo />}
      contactHeading="Want to know more?"
    />
  );
};

export default AboutPage;
