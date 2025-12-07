import React from 'react';
import ReclamationUserChart1 from '@/components/reclamation-user-chart-1';
import ReclamationUserChart2 from '@/components/reclamation-user-chart-2';
import { Skeleton } from '@/components/ui/skeleton';

const Page = async () => {
  //console.log(weeklyData, monthlyData, yearlyData);
  return (
    <div>
      <React.Suspense fallback={<Skeleton />}>
        <ReclamationUserChart1 />
      </React.Suspense>
      <ReclamationUserChart2 />
    </div>
  );
};

export default Page;
