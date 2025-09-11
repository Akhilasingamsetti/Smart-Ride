import QuickBookingForm from '../QuickBookingForm';

export default function QuickBookingFormExample() {
  const handleSubmit = (booking: any) => {
    console.log('Booking submitted:', booking);
  };

  return (
    <div className="max-w-md">
      <QuickBookingForm onSubmit={handleSubmit} />
    </div>
  );
}