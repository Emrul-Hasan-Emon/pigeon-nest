import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../shared/format/date_format.dart';
import '../../catalog/data/storefront_models.dart';

DateTime? _day(String? v) => v == null ? null : DateTime.tryParse(v);

/// "5 months old", "1 year 2 months old", "12 days old". Empty when there is no hatch date.
String ageText(String? hatchDate, [DateTime? now]) {
  final hatched = _day(hatchDate);
  if (hatched == null) return '';
  final today = now ?? DateTime.now();
  var months = (today.year - hatched.year) * 12 + (today.month - hatched.month);
  if (today.day < hatched.day) months -= 1;
  if (months < 0) return '';
  if (months == 0) {
    final days = today.difference(DateTime(hatched.year, hatched.month, hatched.day)).inDays.clamp(0, 100000);
    return '$days ${days == 1 ? 'day' : 'days'} old';
  }
  final years = months ~/ 12;
  final rest = months % 12;
  final parts = [
    if (years > 0) '$years ${years == 1 ? 'year' : 'years'}',
    if (rest > 0) '$rest ${rest == 1 ? 'month' : 'months'}',
  ];
  return '${parts.join(' ')} old';
}

String _date(String? v) {
  final d = _day(v);
  return d == null ? (v ?? '') : formatDate(d);
}

class _Fact extends StatelessWidget {
  const _Fact(this.label, this.value);
  final String label;
  final String? value;

  @override
  Widget build(BuildContext context) {
    if (value == null || value!.trim().isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.s),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(label, style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
        Text(value!),
      ]),
    );
  }
}

/// "Bird details": what the seller says about the birds of the whole product.
class AboutBird extends StatelessWidget {
  const AboutBird({super.key, required this.bird});
  final ProductBird bird;

  @override
  Widget build(BuildContext context) {
    if (bird.isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(top: AppSpacing.l),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('Bird details', style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: AppSpacing.s),
        _Fact('Breed', bird.breed),
        _Fact('Bloodline', bird.bloodline),
        _Fact('About the bloodline', bird.bloodlineNote),
        _Fact('Vaccination programme', bird.vaccinationNote),
        _Fact('Health', bird.healthNote),
        _Fact('Race record', bird.raceRecord),
      ]),
    );
  }
}

/// "This bird": the ring, age, vaccination and parents of the option that is picked.
class SelectedBird extends StatelessWidget {
  const SelectedBird({super.key, required this.bird});
  final SkuBird? bird;

  @override
  Widget build(BuildContext context) {
    final b = bird;
    if (b == null || b.isEmpty) return const SizedBox.shrink();
    final age = ageText(b.hatchDate);
    final vaccine = [b.vaccineName, if (b.vaccinatedOn != null) _date(b.vaccinatedOn)].whereType<String>().where((s) => s.isNotEmpty).join(' · ');
    return Container(
      margin: const EdgeInsets.only(top: AppSpacing.m),
      padding: const EdgeInsets.all(AppSpacing.m),
      decoration: BoxDecoration(color: AppTheme.paper, border: Border.all(color: AppTheme.line), borderRadius: BorderRadius.circular(8)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Text('This bird', style: Theme.of(context).textTheme.titleSmall),
          if (b.vaccinatedOn != null) ...[
            const SizedBox(width: AppSpacing.s),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
              decoration: BoxDecoration(color: AppTheme.success.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(99)),
              child: const Text('Vaccinated', style: TextStyle(color: AppTheme.success, fontSize: 12, fontWeight: FontWeight.w600)),
            ),
          ],
        ]),
        const SizedBox(height: AppSpacing.s),
        _Fact('Ring number', b.ringNumber),
        _Fact('Age', b.hatchDate == null ? null : '${age.isEmpty ? 'Hatched ' : '$age · '}${_date(b.hatchDate)}'),
        _Fact('Vaccine', vaccine),
        if (b.sire != null || b.dam != null)
          Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Expanded(child: _Parent('Father', b.sire)),
            Expanded(child: _Parent('Mother', b.dam)),
          ]),
      ]),
    );
  }
}

class _Parent extends StatelessWidget {
  const _Parent(this.label, this.parent);
  final String label;
  final BirdParent? parent;

  @override
  Widget build(BuildContext context) {
    final p = parent;
    if (p == null) return const SizedBox.shrink();
    return Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
      if (p.imageUrl != null)
        GestureDetector(
          onTap: () => showDialog<void>(context: context, builder: (_) => Dialog(child: InteractiveViewer(child: Image.network(p.imageUrl!)))),
          child: ClipRRect(borderRadius: BorderRadius.circular(8), child: Image.network(p.imageUrl!, width: 56, height: 56, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox(width: 56, height: 56))),
        ),
      if (p.imageUrl != null) const SizedBox(width: AppSpacing.s),
      Expanded(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(label, style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
          if (p.name != null) Text(p.name!, style: const TextStyle(fontWeight: FontWeight.w600)),
          if (p.ringNumber != null) Text(p.ringNumber!, style: const TextStyle(color: AppTheme.slate, fontSize: 12)),
        ]),
      ),
    ]);
  }
}
