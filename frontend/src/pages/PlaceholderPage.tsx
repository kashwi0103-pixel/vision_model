import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

interface PlaceholderPageProps {
  title: string;
  phase: 'Phase 2' | 'Phase 3';
  description: string;
  plannedItems: string[];
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  phase,
  description,
  plannedItems,
}) => {
  const navigate = useNavigate();

  return (
    <Card padding="lg" className="max-w-2xl">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-[14px] bg-brand-light text-brand flex items-center justify-center shrink-0">
          <Layers className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <Badge tone="orange" dot className="mb-3">
            Scheduled for {phase}
          </Badge>
          <h2 className="font-display text-[22px] font-bold text-ink tracking-tight">
            {title}
          </h2>
          <p className="mt-2 text-[14.5px] text-ink-secondary leading-relaxed">
            {description}
          </p>

          <ul className="mt-5 space-y-2 text-[13.5px] text-ink">
            {plannedItems.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-7">
            <Button
              variant="outline"
              leftIcon={<ArrowLeft className="w-4 h-4" />}
              onClick={() => navigate('/dashboard')}
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
