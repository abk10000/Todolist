insert into drills (title, setup, objective, constraints, success_criteria, is_system) values
('Price objection', 'Buyer says price is too high', 'Defend value with quantifiable ROI', '["2 minutes", "no discount"]', '["ROI proof", "next step commitment"]', true),
('Send me an email', 'Buyer tries to end call', 'Re-open discovery with one sharp question', '["under 90 seconds"]', '["new information uncovered"]', true)
on conflict do nothing;
