const COLORS = {
  placed: 'border-tape text-tape',
  processing: 'border-tape text-tape',
  shipped: 'border-paper text-paper',
  delivered: 'border-line text-muted',
  cancelled: 'border-alert text-alert',
};

export default function OrderStatus({ status }) {
  return (
    <span className={`inline-block rounded-sm border px-2 py-0.5 text-sm font-bold capitalize ${COLORS[status]}`}>
      {status}
    </span>
  );
}
