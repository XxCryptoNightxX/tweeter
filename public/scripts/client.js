/* global $ */
$(function () {
  const $form = $('#post-form');
  const $text = $form.find('[name="text"]');
  const $author = $form.find('[name="author"]');
  const $handle = $form.find('[name="handle"]');
  const $post = $form.find('button[type="submit"]');
  const $error = $('#publish-error');
  const $status = $('#status');
  const $timeline = $('#tweets-container');
  const $compose = $('#compose');
  const $toggle = $('#toggle-composer');
  const relativeTime = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  let submitting = false;
  let loadVersion = 0;

  function countCharacters() {
    const text = $text.val();
    const remaining = 140 - Array.from(text).length;
    $('#counter').toggleClass('over-limit', remaining < 0).text(
      remaining >= 0 ? remaining + ' characters left' : -remaining + ' characters over the limit'
    );
    $post.prop('disabled', submitting || !text.trim() || remaining < 0);
  }

  function formatTime(date) {
    const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return relativeTime.format(-minutes, 'minute');
    if (minutes < 1440) return relativeTime.format(-Math.floor(minutes / 60), 'hour');
    return date.toLocaleDateString();
  }

  function renderPost(post) {
    const date = new Date(post.created_at);
    const initials = post.author.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('');
    const identity = $('<div>').addClass('post-identity').append($('<strong>').text(post.author));
    if (post.handle) $('<span>').addClass('handle').text('@' + post.handle).appendTo(identity);
    return $('<article>').addClass('panel post').append(
      $('<header>').append(
        $('<span>').addClass('avatar').attr('aria-hidden', 'true').text(initials.toUpperCase()),
        identity,
        $('<time>').attr({ datetime: date.toISOString(), title: date.toLocaleString() }).text(formatTime(date))
      ),
      $('<p>').text(post.text)
    );
  }

  function loadTimeline() {
    const version = ++loadVersion;
    $('#refresh').prop('disabled', true);
    $timeline.attr('aria-busy', 'true');
    $status.text('Loading posts…');
    $.getJSON('/tweets').done(posts => {
      if (version !== loadVersion) return;
      $timeline.empty().append(posts.map(renderPost));
      $status.text(posts.length ? '' : 'No posts yet.');
    }).fail(() => {
      if (version === loadVersion) $status.text('Posts could not load. Select Refresh to try again.');
    }).always(() => {
      if (version === loadVersion) {
        $('#refresh').prop('disabled', false);
        $timeline.attr('aria-busy', 'false');
      }
    });
  }

  $text.on('input', countCharacters);
  $toggle.on('click', () => {
    const opening = $compose.prop('hidden');
    $compose.prop('hidden', !opening);
    $toggle.attr('aria-expanded', String(opening));
    if (opening) $text.trigger('focus');
  });
  $('#refresh').on('click', loadTimeline);
  $form.on('submit', event => {
    event.preventDefault();
    if ($post.prop('disabled')) return;
    submitting = true;
    countCharacters();
    $error.prop('hidden', true);
    $.ajax({
      url: '/tweets',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({ author: $author.val(), handle: $handle.val(), text: $text.val() })
    }).done(() => {
      $text.val('');
      loadTimeline();
      $text.trigger('focus');
    }).fail(response => {
      $error.text(response.responseJSON?.error || 'Your post could not be saved. Try again.').prop('hidden', false);
    }).always(() => {
      submitting = false;
      countCharacters();
    });
  });
  countCharacters();
  loadTimeline();
});
