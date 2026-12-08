import { useSearchParams } from 'react-router-dom';
import { AppShell } from '../../../components/layout/AppShell';
import { BeneficiariesTab } from '../../beneficiaries/components/BeneficiariesTab';
import { WalletsTab } from '../../wallets/components/WalletsTab';
import { PageHeader, Panel, SegmentedControl } from '../components/controls';

type DestinationTab = 'wallets' | 'beneficiaries';

const TAB_OPTIONS = [
  { value: 'wallets', label: 'Wallets' },
  { value: 'beneficiaries', label: 'Beneficiary' },
] as const;

/** /app/destinations?tab=beneficiaries — the tab lives in the URL so back/refresh keep it. */
export function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: DestinationTab = searchParams.get('tab') === 'beneficiaries' ? 'beneficiaries' : 'wallets';

  const tabs = (
    <SegmentedControl
      ariaLabel="Destination type"
      value={tab}
      onChange={(next) => setSearchParams(next === 'wallets' ? {} : { tab: next }, { replace: true })}
      options={TAB_OPTIONS}
      className="self-start p-1.5"
    />
  );

  return (
    <AppShell>
      <PageHeader title="Destinations" crumbs={[{ label: 'Dashboard', to: '/app' }, { label: 'Destinations' }]} />
      <Panel>{tab === 'wallets' ? <WalletsTab tabs={tabs} /> : <BeneficiariesTab tabs={tabs} />}</Panel>
    </AppShell>
  );
}
