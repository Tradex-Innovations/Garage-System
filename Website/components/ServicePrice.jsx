export default function ServicePrice({ service }) {
  if (!service.price && !service.priceNote) return null;
  return <div className="dc-service-pricing">
    {service.price && <p className="dc-service-price">{service.price}</p>}
    {service.priceNote && <p className="dc-service-price-note">{service.priceNote}</p>}
  </div>;
}
