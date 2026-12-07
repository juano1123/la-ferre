import Alert from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import {
  useCreateCustomerMutation,
  useUpdateCustomerMutation
} from "@/store/services/CustomerService";
import { Customer, CustomerDocumentType } from "@/types/api";
import {
  CUSTOMER_DOCUMENT_TYPE_OPTIONS,
  getApiErrorMessage
} from "@/utils/format";
import { FormEvent, useEffect, useState } from "react";

interface CustomerFormModalProps {
  open: boolean;
  customer?: Customer | null;
  onClose: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CustomerFormModal({
  open,
  customer,
  onClose
}: CustomerFormModalProps) {
  const [createCustomer, createState] = useCreateCustomerMutation();
  const [updateCustomer, updateState] = useUpdateCustomerMutation();

  const [name, setName] = useState("");
  const [documentType, setDocumentType] = useState<CustomerDocumentType>("CI");
  const [documentNumber, setDocumentNumber] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");

  const isEditing = Boolean(customer);
  const saving = createState.isLoading || updateState.isLoading;

  useEffect(() => {
    if (!open) return;
    setName(customer?.name ?? "");
    setDocumentType(customer?.documentType ?? "CI");
    setDocumentNumber(customer?.documentNumber ?? "");
    setEmail(customer?.email ?? "");
    setPhone(customer?.phone ?? "");
    setAddress(customer?.address ?? "");
    setCity(customer?.city ?? "");
    setNotes(customer?.notes ?? "");
    setErrors({});
    setApiError("");
  }, [open, customer]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError("");

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "El nombre es obligatorio.";
    if (email.trim() && !EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Ingresá un email válido.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const body = {
      name: name.trim(),
      documentType,
      documentNumber: documentNumber.trim() || null,
      email: email.trim() || null,
      phone: phone.trim() || null,
      address: address.trim() || null,
      city: city.trim() || null,
      notes: notes.trim() || null
    };

    try {
      if (customer) {
        await updateCustomer({ id: customer.id, body }).unwrap();
      } else {
        await createCustomer(body).unwrap();
      }
      onClose();
    } catch (error) {
      setApiError(getApiErrorMessage(error, "No pudimos guardar el cliente."));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Editar cliente" : "Nuevo cliente"}
      description={
        isEditing
          ? "Actualizá los datos de contacto y la información del cliente."
          : "Registrá un cliente para asociarlo a las salidas de stock."
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="customer-form" loading={saving}>
            {isEditing ? "Guardar cambios" : "Crear cliente"}
          </Button>
        </>
      }
    >
      <form
        id="customer-form"
        onSubmit={handleSubmit}
        className="space-y-5"
        noValidate
      >
        <Field
          label="Nombre o razón social"
          htmlFor="customer-name"
          required
          error={errors.name}
        >
          <Input
            id="customer-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Juan Pérez"
            invalid={Boolean(errors.name)}
            maxLength={300}
            autoComplete="name"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <Field label="Tipo de documento" htmlFor="customer-document-type">
            <Select
              id="customer-document-type"
              value={documentType}
              onChange={(event) =>
                setDocumentType(event.target.value as CustomerDocumentType)
              }
            >
              {CUSTOMER_DOCUMENT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Número de documento"
            htmlFor="customer-document-number"
            hint="Opcional. El CI/RUT debe ser único entre los clientes activos."
          >
            <Input
              id="customer-document-number"
              value={documentNumber}
              onChange={(event) => setDocumentNumber(event.target.value)}
              placeholder="4.123.456-7"
              maxLength={50}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" htmlFor="customer-email" error={errors.email}>
            <Input
              id="customer-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="juan@example.com"
              invalid={Boolean(errors.email)}
              maxLength={254}
              autoComplete="email"
            />
          </Field>

          <Field label="Teléfono" htmlFor="customer-phone">
            <Input
              id="customer-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="099 123 456"
              maxLength={50}
              autoComplete="tel"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Dirección" htmlFor="customer-address">
            <Input
              id="customer-address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Av. 18 de Julio 1234"
              maxLength={500}
              autoComplete="street-address"
            />
          </Field>

          <Field label="Ciudad" htmlFor="customer-city">
            <Input
              id="customer-city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Montevideo"
              maxLength={100}
              autoComplete="address-level2"
            />
          </Field>
        </div>

        <Field label="Notas" htmlFor="customer-notes">
          <Textarea
            id="customer-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Cliente mayorista, condiciones de pago, referencias…"
            maxLength={1000}
          />
        </Field>

        {apiError && <Alert>{apiError}</Alert>}
      </form>
    </Modal>
  );
}
