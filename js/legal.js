/* Terms, PDPA privacy notice and return policy (sample text for this prototype). */
window.LEGAL = (function () {
  const S = window.SLC_DATA.SHOP;
  const docs = {
    terms: { title: 'Terms and Conditions', html:
      '<p class="small text-muted2">Last updated: December 2026. Sample terms for this student prototype.</p>' +
      '<h6>1. Using this platform</h6><p>By creating an account or placing an order you agree to these terms. You must give true information and keep your password private. One account per person.</p>' +
      '<h6>2. Orders and prices</h6><p>Prices are in Malaysian Ringgit (RM). Flash sale prices are valid until the countdown ends. An order is confirmed only after payment succeeds. If an item runs out after you pay, we will refund you in full.</p>' +
      '<h6>3. Points, SLC Coins and rewards</h6><ul><li>Points and SLC Coins have no cash value and cannot be transferred or sold.</li><li>Coupons expire 14 days after redemption and can be used once.</li><li>Rare gear and locker items are virtual collectibles inside this platform only.</li><li>We may cancel rewards gained through cheating, scripts or multiple accounts.</li></ul>' +
      '<h6>4. Stringing service</h6><p>We string to the tension you choose. Very high tensions can damage some frames; our technician may advise you first. We are not responsible for frames that were already cracked.</p>' +
      '<h6>5. Community content</h6><p>Feedback and votes must be respectful. We may remove abusive content.</p>' +
      '<h6>6. Contact</h6><p>' + S.name + ', ' + S.address + '. Tel / WhatsApp: ' + S.phone + '.</p>' },
    privacy: { title: 'Privacy Notice (PDPA 2010)', html:
      '<p class="small text-muted2">Issued under the Personal Data Protection Act 2010 (Act 709). Sample notice for this student prototype.</p>' +
      '<h6>What we collect</h6><ul><li>Account details: username, display name, email and phone number.</li><li>Order, delivery and stringing booking details.</li><li>Activity on the platform: points, badges, votes, game scores and feedback.</li></ul>' +
      '<h6>Why we use it</h6><ul><li>To process orders, deliveries and stringing bookings.</li><li>To run the loyalty programme (points, levels, leaderboard).</li><li>To send promotions, only if you opted in to the newsletter.</li></ul>' +
      '<h6>Leaderboard</h6><p>Only your display name, level, title, avatar and point total appear on the public leaderboard. Your email and phone are never shown.</p>' +
      '<h6>Storage in this prototype</h6><p>This demo keeps all data in your own browser (localStorage). Nothing is sent to a server. Clearing your browser data removes it.</p>' +
      '<h6>Your rights</h6><p>You may ask to access, correct or delete your personal data, or withdraw consent for marketing, by contacting ' + S.phone + '.</p>' },
    returns: { title: 'Return and Exchange Policy', html:
      '<p class="small text-muted2">Sample policy for this student prototype.</p>' +
      '<ul><li>Unused items in original packaging can be exchanged within <b>7 days</b> with the receipt or order number.</li>' +
      '<li>Faulty items: report within 7 days. We will repair, replace or refund after inspection.</li>' +
      '<li>Not returnable: strung rackets, used shuttlecocks, grips that have been opened, and items bought at clearance.</li>' +
      '<li>Refunds go back to the original payment method within 7-14 working days. Points earned from a refunded order are removed.</li>' +
      '<li>Bring exchanges to the store or WhatsApp us to arrange a courier.</li></ul>' }
  };
  function show(kind) { const d = docs[kind]; UI.modal({ title: d.title, body: '<div class="legal">' + d.html + '</div>', size: 'lg', footer: '<button class="btn btn-pink" data-bs-dismiss="modal">Close</button>' }); }
  document.addEventListener('click', e => { const a = e.target.closest('[data-legal]'); if (a) { e.preventDefault(); show(a.dataset.legal); } });
  return { show };
})();
