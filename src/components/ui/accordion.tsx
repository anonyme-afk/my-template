import * as React from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

function Accordion({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div data-slot="accordion" className={cn('flex flex-col', className)}>{children}</div>
}

function AccordionItem({ className, ...props }: React.ComponentProps<'details'>) {
  return <details data-slot="accordion-item" className={cn('group border-b last:border-b-0', className)} {...props} />
}

function AccordionTrigger({ className, children, ...props }: React.ComponentProps<'summary'>) {
  return (
    <summary
      data-slot="accordion-trigger"
      className={cn(
        'flex flex-1 cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-medium transition-all hover:underline [&::-webkit-details-marker]:hidden',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDownIcon className="text-muted-foreground size-4 shrink-0 transition-transform duration-200 group-open:rotate-180" />
    </summary>
  )
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<'div'>) {
  return (
    <div data-slot="accordion-content" className={cn('text-muted-foreground overflow-hidden pb-4 text-sm', className)} {...props}>
      {children}
    </div>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
