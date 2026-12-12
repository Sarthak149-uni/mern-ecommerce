const mongoose = require("mongoose");
const Address = require("../../models/Address");

const sameUser = (req, requestedUserId) => requestedUserId === req.user.id;
const validAddress = (data) =>
  typeof data.address === "string" && data.address.trim() &&
  typeof data.city === "string" && data.city.trim() &&
  typeof data.pincode === "string" && /^[0-9A-Za-z -]{4,10}$/.test(data.pincode.trim()) &&
  typeof data.phone === "string" && /^[+0-9 ()-]{7,20}$/.test(data.phone.trim());

const addAddress = async (req, res) => {
  try {
    const { address, city, pincode, phone, notes = "" } = req.body || {};
    if (!validAddress({ address, city, pincode, phone })) {
      return res.status(400).json({ success: false, message: "Provide a valid address, city, pincode and phone number." });
    }
    const created = await Address.create({
      userId: req.user.id,
      address: address.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      phone: phone.trim(),
      notes: typeof notes === "string" ? notes.trim().slice(0, 500) : "",
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    console.error("Add address error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to save address." });
  }
};

const fetchAllAddress = async (req, res) => {
  try {
    if (!sameUser(req, req.params.userId)) return res.status(403).json({ success: false, message: "You cannot access another customer's addresses." });
    const list = await Address.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    console.error("Fetch addresses error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to fetch addresses." });
  }
};

const editAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;
    if (!sameUser(req, userId)) return res.status(403).json({ success: false, message: "You cannot edit another customer's address." });
    if (!mongoose.Types.ObjectId.isValid(addressId)) return res.status(400).json({ success: false, message: "Invalid address identifier." });

    const allowed = ["address", "city", "pincode", "phone", "notes"];
    const updates = {};
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(req.body || {}, key)) updates[key] = req.body[key];
    }
    if (Object.keys(updates).some((key) => typeof updates[key] !== "string")) {
      return res.status(400).json({ success: false, message: "Address fields must be text." });
    }
    if (updates.address !== undefined) updates.address = updates.address.trim();
    if (updates.city !== undefined) updates.city = updates.city.trim();
    if (updates.pincode !== undefined) updates.pincode = updates.pincode.trim();
    if (updates.phone !== undefined) updates.phone = updates.phone.trim();
    if (updates.notes !== undefined) updates.notes = updates.notes.trim().slice(0, 500);

    const updated = await Address.findOneAndUpdate(
      { _id: addressId, userId: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: "Address not found." });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error("Update address error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to update address." });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;
    if (!sameUser(req, userId)) return res.status(403).json({ success: false, message: "You cannot delete another customer's address." });
    if (!mongoose.Types.ObjectId.isValid(addressId)) return res.status(400).json({ success: false, message: "Invalid address identifier." });
    const deleted = await Address.findOneAndDelete({ _id: addressId, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, message: "Address not found." });
    return res.status(200).json({ success: true, message: "Address deleted successfully." });
  } catch (error) {
    console.error("Delete address error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to delete address." });
  }
};

module.exports = { addAddress, editAddress, fetchAllAddress, deleteAddress };