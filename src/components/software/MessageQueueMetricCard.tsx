import React from 'react';

interface MessageQueueMetricCardProps {
  value: number;
  label: React.ReactNode;
  valueClassName?: string;
  labelClassName?: string;
}

// 消息中间件指标卡：Topic 与 Broker 两组指标共用同一展示口径
export const MessageQueueMetricCard: React.FC<MessageQueueMetricCardProps> = ({
  value,
  label,
  valueClassName = 'text-cyan-300',
  labelClassName = 'text-[11px] text-slate-400 font-sans mt-2 leading-tight',
}) => {
  return (
    <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
      <div className={`text-2xl font-black ${valueClassName}`}>
        {value.toLocaleString('en-US')}
      </div>
      <div className={labelClassName}>{label}</div>
    </div>
  );
};
