import React, { useEffect } from 'react';
import { Briefcase } from 'lucide-react';
import api from '../../../shared/api/axiosInstance';
import InfoLayout from '../../../../LandingPage/site/InfoLayout';
import useSitePage from '../../../../LandingPage/site/useSitePage';

const CareersPage = () => {
  const { html, loading } = useSitePage(api, 'careers');
  useEffect(() => { document.title = 'Careers | Gogo'; }, []);
  return (
    <InfoLayout
      path="/taxi/careers"
      eyebrow="Careers"
      title="Build Gogo with us"
      subtitle="Join a team making food, groceries, rides and shopping simple for everyone."
      icon={Briefcase}
      service="taxi"
      crumbs={['Careers']}
      html={html}
      loading={loading}
      empty="We are not listing open roles right now. Write to us and we will keep your details."
      contactHeading="Send us your CV"
    />
  );
};

export default CareersPage;
