import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { Card, Empty } from '../components/ui';

export function NaoEncontrada() {
  return (
    <Card>
      <Empty icon={MapPin} title="Página não encontrada" description="O endereço pode ter mudado ou não existe mais."
        action={<div className="row"><Link to="/pracas" className="btn btn-primary">Ver praças</Link><Link to="/" className="btn btn-secondary">Página inicial</Link></div>} />
    </Card>
  );
}
