import { InquiryPanel } from '../components/inquiry/InquiryPanel';
import { PageHeader } from '../components/ui';

/** お問い合わせ */
export default function InquiryPage() {
  return (
    <div>
      <PageHeader title="お問い合わせ" description="不具合や使い方の質問を送れます" />
      <InquiryPanel />
    </div>
  );
}
