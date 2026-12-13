import {
  Tabs,
  TabsHighlight,
  TabsHighlightItem,
  TabsList,
  TabsTrigger,
} from '@/components/animate-ui/primitives/animate/tabs';

// Underlined tabs used on My closet and Admin. `tabs` looks like [['listings', 'For sale'], ...]
export default function SectionTabs({ tabs, value, onChange, children }) {
  return (
    <Tabs value={value} onValueChange={onChange}>
      <TabsHighlight className="border-tape inset-0 border-b-3">
        <TabsList className="border-line mb-8 flex border-b">
          {tabs.map(([id, label]) => (
            <TabsHighlightItem key={id} value={id}>
              <TabsTrigger
                value={id}
                id={`tab-${id}`}
                aria-controls="tab-panel"
                aria-selected={value === id}
                className="min-h-12 px-4 text-lg font-bold"
              >
                {label}
              </TabsTrigger>
            </TabsHighlightItem>
          ))}
        </TabsList>
      </TabsHighlight>
      <div role="tabpanel" id="tab-panel" aria-labelledby={`tab-${value}`}>
        {children}
      </div>
    </Tabs>
  );
}
