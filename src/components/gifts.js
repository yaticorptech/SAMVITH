// Suggested donations, shared by the home page and the donate page.
export const gifts = [
  { value: 1000, text: "Support one student’s learning journey" },
  { value: 5000, text: "Help multiple students access resources" },
  { value: 10000, text: "Empower a small group of students" },
  { value: 25000, text: "Fund learning for an entire classroom" },
  { value: 50000, text: "Transform a batch of students into innovators" },
];
export const rupees = value => `₹${value.toLocaleString("en-IN")}`;
