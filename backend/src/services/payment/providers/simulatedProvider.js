export const simulatedProvider = {
  async createPayment(payment) {
    return {
      provider: 'simulated',
      providerTransactionId: `SIM-${Date.now()}-${payment._id.toString().slice(-6)}`,
      providerResponse: {
        mode: 'development',
        message: 'Simulated payment created'
      }
    };
  },

  async verifyPayment(payment) {
    return {
      verified: payment.status === 'paid',
      providerResponse: payment.providerResponse
    };
  },

  async handleCallback(payload) {
    return {
      providerTransactionId: payload.providerTransactionId,
      status: payload.status
    };
  }
};
