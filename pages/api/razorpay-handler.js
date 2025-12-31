export default async function handler(req, res) {
    if (req.method !== "POST") {
      return res.status(405).json({ message: "Method not allowed" });
    }
  
    try {
      const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;
  
      const redirectUrl =
        `/razorpay-paymentStatus?` +
        `razorpay_payment_id=${encodeURIComponent(razorpay_payment_id)}&` +
        `razorpay_order_id=${encodeURIComponent(razorpay_order_id)}&` +
        `razorpay_signature=${encodeURIComponent(razorpay_signature)}`;
  
      return res.redirect(302, redirectUrl);
    } catch (error) {
      console.error("Razorpay processing error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  