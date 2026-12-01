import { useForm } from "react-hook-form";

import { API } from "../api.js";
import { SPECIES, LABELS } from "../data/species.js";

function RequestForm({ onSent }) {
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ 
    mode: "onTouched",
    shouldUnregister: true,
  });

  const species = watch("species");
  const reason = watch("reason") ?? "";

  async function sendRequest(data) {
    let res;
    try {
      res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.field, { message: body.error });
        return;
      }
    } catch (error) {
      console.log(error);
      setError("root.server", {
        message: "Couldn't reach the clinic. Check your connection and try again.",
      });
      return;
    }

    const body = await res.json();
    if (!res.ok) {
      setError(body.field, { message: body.error });
      return;
    }
    onSent(body);
  }

  return (
    <section className="panel">
      <h2 className="panel-title">Your pet</h2>
      <form className="request-form" onSubmit={handleSubmit(sendRequest)}>
        {errors.root && (
          <p className="field-error">{errors.root.message}</p>
        )}
        <div className="field">
          <label className="field-label" htmlFor="petName">Pet's name</label>
          <input id="petName" className={errors.petName ? "input input-error" : "input"} {...register("petName", { required: "Enter your pet's name",
            validate: (value) => value.trim() !== "" || "Enter your pet's name, not only spaces",
           })} />
           {errors.petName && (
             <p className="field-error">{errors.petName.message}</p>
           )}
        </div>

        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor="species">Animal</label>
            <select id="species" className={errors.species ? "input input-error" : "input"} {...register("species", { required: "Choose the kind of animal",
             })}>
              <option value="">Choose one</option>
              {SPECIES.map((kind) => (
                <option key={kind} value={kind}>
                  {LABELS[kind]}
                </option>
              ))}
            </select>
            {errors.species && (
              <p className="field-error">{errors.species.message}</p>
            )}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="weightKg">Weight (kg)</label>
            <input
              id="weightKg"
              className={errors.weightKg ? "input input-error" : "input"}
              type="number"
              step="0.1"
              {...register("weightKg", {
                required: "Enter the weight in kg",
                min: { value: 0.1, message: "Enter a weight of at least 0.1 kg" },
                max: { value: 100, message: "Enter a weight of at most 100 kg" },
                valueAsNumber: true,
              })}
            />
            {errors.weightKg && (
              <p className="field-error">{errors.weightKg.message}</p>
            )}
          </div>
        </div>
        
        {species === "other" && (
        <div className="field">
          <label className="field-label" htmlFor="otherSpecies">Which animal?</label>
          <input id="otherSpecies" className={errors.otherSpecies ? "input input-error" : "input"} 
          {...register("otherSpecies", {
            required: "Say which animal your pet is",
          })} />
          {errors.otherSpecies && (
            <p className="field-error">{errors.otherSpecies.message}</p>
          )}
        </div>
        )}
        <div className="field-row">
          <div className="field">
            <label className="field-label" htmlFor="day">Day</label>
            <input
              id="day"
              className={errors.day ? "input input-error" : "input"}
              type="date"
              {...register("day", { required: "Choose a day" })}
            />
            {errors.day && (
              <p className="field-error">{errors.day.message}</p>
            )}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="phone">Your phone</label>
            <input
              id="phone"
              className={errors.phone ? "input input-error" : "input"}
              type="tel"
              {...register("phone", { required: "Enter a phone number", 
                pattern: {
                  value: /^\d{3}-\d{3}-\d{4}$/,
                  message: "Enter a phone number in the format 206-555-0142"
                },
               })}
            />
            {errors.phone && (
              <p className="field-error">{errors.phone.message}</p>
            )}
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="reason">Reason for the visit</label>
          <textarea
            id="reason"
            className={errors.reason ? "input input-error" : "input"}
            rows="3"
            {...register("reason", {
              required: "Say why your pet needs to be seen",
              maxLength: { value: 200, message: "Keep the reason to 200 characters" },
            })}
          />
          <p className="field-hint">{reason.length}/200 characters</p>
          {errors.reason && (
            <p className="field-error">{errors.reason.message}</p>
          )}
        </div>

        {errors.root?.server && (
          <p className="field-error">{errors.root.server.message}</p>
        )}

        <button className="send-button" disabled={isSubmitting}>{isSubmitting ? "Sending..." : "Send request"}</button>
      </form>
    </section>
  );
}

export default RequestForm;
