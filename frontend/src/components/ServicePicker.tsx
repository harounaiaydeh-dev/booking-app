import type { Service } from '../api/bookingApi'
import { duration, price } from '../format'
import { Choice } from './Choice'

interface ServicePickerProps {
  services: Service[]
  chosen: Service
  onChoose: (service: Service) => void
}

export function ServicePicker({ services, chosen, onChoose }: ServicePickerProps) {
  return (
    <fieldset>
      <legend>Choose a service</legend>
      <div className="services">
        {services.map((service) => (
          <Choice
            key={service.id}
            group="service"
            value={String(service.id)}
            chosen={service.id === chosen.id}
            onChoose={() => onChoose(service)}
            className="service"
          >
            <b>{service.name}</b>
            <span className="price">{price(service.priceCents)}</span>
            <small>{duration(service.durationMinutes)}</small>
          </Choice>
        ))}
      </div>
    </fieldset>
  )
}
