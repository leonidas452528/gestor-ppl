import React from 'react';

const ReportCard = ({ title, icon: Icon, reports }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      <div className="space-y-3">
        {reports.map((report, index) => (
          <div key={index} className="bg-accent/50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-sm">{report.title}</h4>
              <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">
                {report.status}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{report.date}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportCard;