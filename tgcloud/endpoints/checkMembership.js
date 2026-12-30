import { api } from 'sdk';
import { EndpointError } from 'sdk';

const CHANNEL = '@MoviesPlugKE';

export default async function (_input, ctx) {
  const user = ctx.initData?.user;
  if (!user?.id) throw new EndpointError('Open CINEMAX from Telegram to continue.');

  try {
    const member = await api.getChatMember({
      chat_id: CHANNEL,
      user_id: user.id,
    });

    const status = member.status;
    const isMember = ['creator', 'administrator', 'member'].includes(status)
      || (status === 'restricted' && member.is_member === true);

    return {
      isMember,
      status,
      firstName: user.first_name ?? '',
      username: user.username ?? null,
    };
  } catch (error) {
    console.error('Membership check failed', error);
    throw new EndpointError('We could not verify your channel membership. Please try again.');
  }
}
