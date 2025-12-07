import ReclamationClientChart1 from '@/components/reclamation-client-chart-1';
import ReclamationUserChart1 from '@/components/reclamation-user-chart-1';
import React from 'react';

const Page = () => {
  return (
    <div>
      <ReclamationUserChart1 />
      <ReclamationClientChart1 />
    </div>
  );
};

export default Page;
