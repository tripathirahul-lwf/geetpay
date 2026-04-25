import db from "../configs/db.js";

export const createLoan = async (data) => {
  const { id, amount, purpose, hasLoan } = data;

  if (id) {
    const [result] = await db.execute(
      "UPDATE applications SET amount = ?, purpose = ?, hasLoan = ? WHERE id = ?",
      [amount, purpose, hasLoan, id]
    );
    return result;
  }

  const [result] = await db.execute(
    "INSERT INTO applications (amount, purpose, hasLoan) VALUES (?, ?, ?)",
    [amount, purpose, hasLoan]
  );

  return result;
};