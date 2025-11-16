import React from 'react';

const AdBanner: React.FC = () => {
  return (
    <div className="mt-6 w-full max-w-2xl bg-gray-200 text-gray-600 p-4 rounded-lg text-center text-sm">
      <p>Upgrade to <span className="font-bold">FitZeePal Premium</span> for an ad-free experience and more features!</p>
    </div>
  );
};

export default AdBanner;
