import React from 'react';
import { cn } from "@/lib/utils";

const TimelineCard = ({ event }) => {
  const Icon = event.icon;
  
  return (
    <div className="relative pl-12 pb-8">
      <div className="absolute left-0 top-0 w-12 h-12 bg-primary rounded-full flex items-center justify-center z-10">
        <Icon className="w-5 h-5 text-primary-foreground" />
      </div>
      <div className="bg-accent/50 rounded-lg p-4 ml-4">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold">{event.title}</h4>
          <span className="text-xs text-muted-foreground">{event.time}</span>
        </div>
        <p className="text-sm text-muted-foreground mb-1">{event.description}</p>
        <p className="text-xs text-muted-foreground">{event.date}</p>
      </div>
    </div>
  );
};

export default TimelineCard;
