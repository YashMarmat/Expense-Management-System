const formatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});
export const money = (minor) => formatter.format(minor / 100);
