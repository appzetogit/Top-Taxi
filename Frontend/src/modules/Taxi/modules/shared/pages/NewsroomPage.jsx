import React, { useEffect } from 'react';
import { Newspaper } from 'lucide-react';
import api from '../../../shared/api/axiosInstance';
import InfoLayout from '../../../../LandingPage/site/InfoLayout';
import useSitePage from '../../../../LandingPage/site/useSitePage';

const NewsroomPage = () => {
  const { html, loading } = useSitePage(api, 'newsroom');
  useEffect(() => { document.title = 'Newsroom | Gogo'; }, []);
  return (
    <InfoLayout
      path="/taxi/newsroom"
      eyebrow="Newsroom"
      title="News and media"
      subtitle="Announcements, updates and how to reach our team."
      icon={Newspaper}
      service="quick"
      crumbs={['Newsroom']}
      html={html}
      loading={loading}
      empty="No announcements yet. Media enquiries are welcome at the address on this page."
      contactHeading="Media enquiries"
    />
  );
};

export default NewsroomPage;
